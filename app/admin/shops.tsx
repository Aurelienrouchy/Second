/**
 * Admin Panel - Shops Management
 * Liste et gestion des boutiques (validation, rejet, suspension)
 */

import RejectionModal, { RejectionModalRef } from '@/features/admin/components/RejectionModal';
import ShopValidationCard from '@/features/admin/components/ShopValidationCard';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { useUser } from '@/hooks/useAuth';
import { ShopService } from '@/services/shopService';
import { UserService } from '@/services/userService';
import { Shop } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius } from '@/constants/theme';
import { AdminSectionNav } from '@/features/admin';
import { CancelledError, useQuery } from '@tanstack/react-query';
import { useShippingPurchaseContext } from '@/hooks/useShippingPurchaseContext';
import { getAuthSessionGeneration } from '@/store/authStore';

type TabType = 'pending' | 'approved' | 'rejected' | 'suspended' | 'all';

export default function AdminShopsScreen() {
  const router = useRouter();
  const user = useUser();
  const [selectedTab, setSelectedTab] = useState<TabType>('pending');
  const context = useShippingPurchaseContext(`admin-shops:${selectedTab}`, user?.id ?? null);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [modalMode, setModalMode] = useState<'reject' | 'suspend'>('reject');
  const [busy, setBusy] = useState<{frame: symbol; focus: number; value: boolean} | null>(null);
  const isSubmitting = busy?.frame === context.frame && busy.focus === context.focusRevision && busy.value;
  const rejectionModalRef = useRef<RejectionModalRef>(null);
  const modalSelection = useRef<{operation: ReturnType<typeof context.capture>; shopId: string; mode: 'reject' | 'suspend'} | null>(null);
  const permission = useQuery({queryKey: ['admin-shop-permission', user?.id, getAuthSessionGeneration(), context.focusRevision],
    enabled: !!user && context.focused, staleTime: 0, gcTime: 0, retry: false, queryFn: async ({signal}) => {
      try {
        const op = context.capture(); const allowed = await UserService.isUserAdmin(op.session.uid); context.assertCurrent(op); return allowed;
      } catch (error) {
        if (signal.aborted || error && typeof error === 'object' && 'code' in error && error.code === 'client/stale-operation') throw new CancelledError({revert: true});
        throw error;
      }
    }});
  const isAdmin = context.focused && permission.isSuccess && !permission.isFetching && permission.data === true;
  const shopsQuery = useQuery({queryKey: ['admin-shops', user?.id, getAuthSessionGeneration(), selectedTab, context.focusRevision],
    enabled: isAdmin, staleTime: 0, gcTime: 0, retry: false, queryFn: async ({signal}) => {
      try {
      const operation = context.capture();
      let fetchedShops: Shop[] = [];

      switch (selectedTab) {
        case 'pending':
          fetchedShops = await ShopService.getPendingShops();
          break;
        case 'approved':
          fetchedShops = await ShopService.getApprovedShops();
          break;
        case 'rejected':
          fetchedShops = await ShopService.getRejectedShops();
          break;
        case 'suspended':
          fetchedShops = await ShopService.getSuspendedShops();
          break;
        case 'all':
          // Get all shops
          const [pending, approved, rejected, suspended] = await Promise.all([
            ShopService.getPendingShops(),
            ShopService.getApprovedShops(),
            ShopService.getRejectedShops(),
            ShopService.getSuspendedShops(),
          ]);
          fetchedShops = [...pending, ...approved, ...rejected, ...suspended];
          break;
      }

      context.assertCurrent(operation);
      return [...new Map(fetchedShops.map(shop => [shop.id, shop])).values()];
      } catch (error) {
        if (signal.aborted || error && typeof error === 'object' && 'code' in error && error.code === 'client/stale-operation') throw new CancelledError({revert: true});
        throw error;
      }
    }});
  const shops = isAdmin && !shopsQuery.isError ? shopsQuery.data ?? [] : [];
  const isLoading = permission.isPending || permission.isFetching || shopsQuery.isFetching;
  const loadShops = () => {try {context.capture(); if (isAdmin) void shopsQuery.refetch();} catch { /* Inactive operator. */ }};
  useEffect(() => {
    modalSelection.current = null; rejectionModalRef.current?.hide();
  }, [context.frame, context.focusRevision]);

  const handleApprove = async (shop: Shop) => {
    if (!user || !isAdmin) return;
    let opened: ReturnType<typeof context.capture>;
    try {opened = context.capture();} catch {return;}

    Alert.alert(
      'Approuver la boutique',
      `Êtes-vous sûr de vouloir approuver "${shop.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Approuver',
          style: 'default',
          onPress: async () => {
            if (!context.isCurrent(opened)) return;
            const operation = context.start(); if (!operation) return;
            try {
              setBusy({frame: context.frame, focus: context.focusRevision, value: true});
              await ShopService.approveShop(shop.id, {expectedUid: operation.session.uid, assertCurrent: () => context.assertCurrent(operation)});
              context.assertCurrent(operation);
              Alert.alert('Succès', 'La boutique a été approuvée');
              loadShops();
            } catch (error) {
              if (!context.isCurrent(operation)) return;
              if (__DEV__) console.error('Error approving shop:', error);
              Alert.alert('Erreur', 'Impossible d\'approuver la boutique');
            } finally {
              if (context.isCurrent(operation)) setBusy({frame: context.frame, focus: context.focusRevision, value: false});
              context.finish(operation);
            }
          },
        },
      ]
    );
  };

  const handleReject = (shop: Shop) => {
    if (!isAdmin) return;
    try {modalSelection.current = {operation: context.capture(), shopId: shop.id, mode: 'reject'};} catch {return;}
    setSelectedShop(shop);
    setModalMode('reject');
    rejectionModalRef.current?.show();
  };

  const handleSuspend = (shop: Shop) => {
    if (!isAdmin) return;
    try {modalSelection.current = {operation: context.capture(), shopId: shop.id, mode: 'suspend'};} catch {return;}
    setSelectedShop(shop);
    setModalMode('suspend');
    rejectionModalRef.current?.show();
  };

  const handleConfirmModal = async (reason: string) => {
    const selection = modalSelection.current;
    if (!user || !isAdmin || !selectedShop || !selection || selection.shopId !== selectedShop.id || selection.mode !== modalMode || !context.isCurrent(selection.operation)) return;
    const operation = context.start(); if (!operation) return;
    try {
      setBusy({frame: context.frame, focus: context.focusRevision, value: true});
      const options = {expectedUid: operation.session.uid, assertCurrent: () => context.assertCurrent(operation)};
      if (modalMode === 'suspend') await ShopService.suspendShop(selectedShop.id, reason, options);
      else await ShopService.rejectShop(selectedShop.id, reason, options);
      context.assertCurrent(operation);
      Alert.alert('Succès', modalMode === 'suspend' ? 'La boutique a été suspendue' : 'La boutique a été rejetée');
      loadShops();
    } catch (error) {
      if (!context.isCurrent(operation)) return;
      if (__DEV__) console.error('Error rejecting shop:', error);
      Alert.alert('Erreur', modalMode === 'suspend' ? 'Impossible de suspendre la boutique' : 'Impossible de rejeter la boutique');
      throw error;
    } finally {
      if (context.isCurrent(operation)) setBusy({frame: context.frame, focus: context.focusRevision, value: false});
      context.finish(operation);
    }
  };

  const handleViewDetails = (shop: Shop) => {
    if (!isAdmin) return;
    try {context.capture();} catch {return;}
    router.push(`/admin/shop-detail/${shop.id}`);
  };

  const getStatsCount = (status: TabType) => {
    if (status === 'all') return shops.length;
    return shops.filter((s) => s.status === status).length;
  };

  const renderShopItem = ({ item }: { item: Shop }) => (
    <View>
      <ShopValidationCard
        shop={item}
        onApprove={() => handleApprove(item)}
        onReject={() => handleReject(item)}
        onViewDetails={() => handleViewDetails(item)}
        disabled={isSubmitting}
      />
      {item.status === 'approved' && (
        <Pressable
          style={[styles.suspendButton, isSubmitting && styles.buttonDisabled]}
          onPress={() => handleSuspend(item)}
          disabled={isSubmitting}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Ionicons name="pause-circle-outline" size={18} color={colors.warning} />
          <Text style={styles.suspendButtonText}>Suspendre</Text>
        </Pressable>
      )}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="storefront-outline" size={64} color={colors.muted} />
      <Text style={styles.emptyTitle}>Aucune boutique</Text>
      <Text style={styles.emptyText}>
        {selectedTab === 'pending'
          ? 'Aucune boutique en attente de validation'
          : 'Aucune boutique dans cette catégorie'}
      </Text>
    </View>
  );

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {permission.isError || permission.isSuccess && permission.data !== true ? <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>{permission.isError ? 'Impossible de vérifier les permissions' : 'Accès administratif requis'}</Text>
          <Pressable onPress={() => {try {context.capture(); void permission.refetch();} catch {/* Inactive operator. */}}}><Text style={styles.emptyText}>Réessayer</Text></Pressable>
          <Pressable onPress={() => router.back()}><Text style={styles.emptyText}>Retour</Text></Pressable>
        </View> :
        <View style={styles.skeletonContainer}>
          {Array.from({ length: 3 }).map((_, i) => (
            <ShopCardSkeleton key={i} />
          ))}
        </View>}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']} testID="admin-shops-screen">
      {/* Header */}
      <SafeAreaView style={styles.headerSafeArea} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Pressable onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="chevron-back" size={24} color={colors.foreground} />
            </Pressable>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Panel Admin</Text>
              <Text style={styles.headerSubtitle}>Gestion des boutiques</Text>
            </View>
          </View>
          <Pressable onPress={loadShops} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="refresh" size={24} color={colors.primary} />
          </Pressable>
        </View>
      </SafeAreaView>

      <AdminSectionNav />

      {/* Tabs */}
      <View style={styles.tabs}>
        <Pressable
          testID="admin-shops-tab-pending"
          style={[styles.tab, selectedTab === 'pending' && styles.tabActive]}
          onPress={() => setSelectedTab('pending')}
        >
          <Text style={[styles.tabText, selectedTab === 'pending' && styles.tabTextActive]}>
            En attente
          </Text>
          {getStatsCount('pending') > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{getStatsCount('pending')}</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          testID="admin-shops-tab-approved"
          style={[styles.tab, selectedTab === 'approved' && styles.tabActive]}
          onPress={() => setSelectedTab('approved')}
        >
          <Text style={[styles.tabText, selectedTab === 'approved' && styles.tabTextActive]}>
            Approuvées
          </Text>
        </Pressable>

        <Pressable
          testID="admin-shops-tab-rejected"
          style={[styles.tab, selectedTab === 'rejected' && styles.tabActive]}
          onPress={() => setSelectedTab('rejected')}
        >
          <Text style={[styles.tabText, selectedTab === 'rejected' && styles.tabTextActive]}>
            Rejetées
          </Text>
        </Pressable>

        <Pressable
          testID="admin-shops-tab-suspended"
          style={[styles.tab, selectedTab === 'suspended' && styles.tabActive]}
          onPress={() => setSelectedTab('suspended')}
        >
          <Text style={[styles.tabText, selectedTab === 'suspended' && styles.tabTextActive]}>
            Suspendues
          </Text>
        </Pressable>

        <Pressable
          testID="admin-shops-tab-all"
          style={[styles.tab, selectedTab === 'all' && styles.tabActive]}
          onPress={() => setSelectedTab('all')}
        >
          <Text style={[styles.tabText, selectedTab === 'all' && styles.tabTextActive]}>
            Toutes
          </Text>
        </Pressable>
      </View>

      {/* Liste des boutiques */}
      {isLoading ? (
        <View style={styles.skeletonContainer}>
          {Array.from({ length: 4 }).map((_, i) => (
            <ShopCardSkeleton key={i} />
          ))}
        </View>
      ) : shopsQuery.isError ? <View style={styles.emptyContainer}><Text style={styles.emptyTitle}>Impossible de charger les boutiques</Text><Pressable onPress={loadShops}><Text style={styles.emptyText}>Réessayer</Text></Pressable></View> : (
        <FlashList
          data={shops}
          renderItem={renderShopItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modal de rejet / suspension */}
      <RejectionModal
        ref={rejectionModalRef}
        shopName={selectedShop?.name || ''}
        mode={modalMode}
        onConfirm={handleConfirmModal}
      />
    </SafeAreaView>
  );
}

// =============================================================================
// SKELETON
// =============================================================================

const ShopCardSkeleton = React.memo(function ShopCardSkeleton() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonCardHeader}>
        <Skeleton width={80} height={80} borderRadius={radius.lg} />
        <View style={styles.skeletonCardInfo}>
          <Skeleton width={140} height={18} borderRadius={radius.sm} />
          <Skeleton width={90} height={14} borderRadius={radius.sm} style={{ marginTop: 6 }} />
          <Skeleton width={110} height={14} borderRadius={radius.sm} style={{ marginTop: 6 }} />
        </View>
        <Skeleton width={72} height={28} borderRadius={radius.lg} />
      </View>
      <SkeletonText lines={2} style={{ marginTop: 12 }} />
    </View>
  );
});

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  headerSafeArea: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceWarm,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.foreground,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.muted,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceWarm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceWarm,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.white,
  },
  badge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
  },
  listContent: {
    padding: 16,
  },
  suspendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    marginTop: -4,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: colors.warningLight,
  },
  suspendButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.warning,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.surfaceWarm,
  },
  skeletonCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  skeletonCardInfo: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.foreground,
  },
  emptyText: {
    fontSize: 16,
    color: colors.muted,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

