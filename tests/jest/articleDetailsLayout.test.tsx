import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import type { Article } from '@/types';
import { getCategoryPath } from '@/data/categories-v2';
import { ArticleDetails } from '@/features/article/components/ArticleDetails';
import { buildTags, getCompactCategoryLabel } from '@/features/article/utils';

let mockShippingEnabled = false;
jest.mock('@/config/featureFlags', () => ({ get SHIPPING_ENABLED() { return mockShippingEnabled; } }));
jest.mock('@/features/article/components/SimilarProducts', () => ({ __esModule: true, default: () => null }));
jest.mock('@/components/ui', () => ({ Avatar: () => null }));

const TRENCH = 'women_clothing_coats_coats_trench';
const UNDERWEAR = 'women_clothing_lingerie_panties';
function fixture(overrides: Partial<Article> = {}): Article {
  return {
    id: 'synthetic-article', title: 'Trench beige ceinturé', brand: 'Zara', price: 45,
    category: 'Ancienne catégorie', categoryIds: getCategoryPath(TRENCH)!,
    condition: 'très bon état', size: { value: 'M', system: 'EU' },
    colors: ['bleu-marine', 'blanc'], materials: ['coton', 'elasthanne'], pattern: 'Uni',
    description: 'Coupe droite, porté quelques fois.', images: [], sellerId: 'synthetic-seller',
    sellerName: 'Camille', createdAt: new Date('2026-11-28T12:00:00.000Z'),
    isActive: true, isSold: false, likes: 12, views: 148, ...overrides,
  };
}
function show(article: Article) {
  const onViewProfile = jest.fn();
  return {
    ...render(<ArticleDetails article={article} tags={buildTags(article)} categoryLabel={article.category}
      sellerRating={undefined} shippingCost={undefined} onViewProfile={onViewProfile} />),
    onViewProfile,
  };
}
beforeEach(() => { mockShippingEnabled = false; });

it('affiche marque seule, catégorie courte et attributs lisibles, avec seulement taille et état en badges', () => {
  const article = fixture();
  const screen = show(article);
  expect(screen.getByText('Zara')).toBeOnTheScreen();
  expect(screen.getByText('Femmes · Trenchs')).toBeOnTheScreen();
  expect(screen.queryByText(/Vêtements > Manteaux/)).toBeNull();
  expect(screen.getByText('Bleu marine, Blanc')).toBeOnTheScreen();
  expect(screen.getByText('Coton, Élasthanne')).toBeOnTheScreen();
  expect(screen.getByText('Uni')).toBeOnTheScreen();
  expect(buildTags(article)).toEqual(['Taille M EU', 'Très bon état']);
  expect(screen.getByText('12')).toBeOnTheScreen();
  expect(screen.getByText('148 vues')).toBeOnTheScreen();
  fireEvent.press(screen.getByLabelText('Voir le profil de Camille'));
  expect(screen.onViewProfile).toHaveBeenCalledTimes(1);
});

it('résout une feuille seule et une racine seule, mais conserve le repli historique des chemins inconnus ou incohérents', () => {
  expect(getCompactCategoryLabel(fixture({ categoryIds: [TRENCH] }))).toBe('Femmes · Trenchs');
  expect(getCompactCategoryLabel(fixture({ categoryIds: ['women'] }))).toBe('Femmes');
  expect(getCompactCategoryLabel(fixture({ categoryIds: ['women', 'unknown'] }))).toBe('Ancienne catégorie');
  expect(getCompactCategoryLabel(fixture({ categoryIds: ['men', TRENCH] }))).toBe('Ancienne catégorie');
});

it('omet les sections optionnelles vides et conserve une taille historique sans lui inventer un système', () => {
  const historical = fixture({
    brand: undefined, categoryIds: [], category: '', colors: [], materials: [], pattern: '',
    description: ' ', condition: '' as Article['condition'], size: 'M' as unknown as Article['size'],
  });
  const screen = show(historical);
  expect(screen.getByText('Taille M (système non déclaré)')).toBeOnTheScreen();
  for (const title of ['Détails', 'Description', 'Remise en personne', 'Lieux de rencontre suggérés', 'Livraison']) {
    expect(screen.queryByText(title)).toBeNull();
  }
});

it('préserve toutes les déclarations du vendeur même sans description libre', () => {
  const article = fixture({
    categoryIds: getCategoryPath(UNDERWEAR)!, condition: 'neuf', description: '',
    hygieneDeclaration: {
      schemaVersion: 1, kind: 'underwear', neverWorn: true, declaredBy: 'synthetic-seller',
      declaredAt: { seconds: 1795860000, nanoseconds: 0 }, categoryIds: getCategoryPath(UNDERWEAR)!,
    },
    hasKnownDefects: true, defectsDescription: 'Petite marque sur la couture.',
    hasAlterations: null,
  });
  const screen = show(article);
  expect(screen.getByText('Description')).toBeOnTheScreen();
  expect(screen.getByText('Le vendeur déclare que ce sous-vêtement n’a jamais été porté.')).toBeOnTheScreen();
  expect(screen.getByText('Petite marque sur la couture.')).toBeOnTheScreen();
  expect(screen.getByText('Le vendeur ne sait pas si l’article a été retouché.')).toBeOnTheScreen();
});

it('distingue la localité de remise des lieux suggérés et ne montre pas la livraison désactivée', () => {
  const neighborhood = { id: 'synthetic-neighborhood', name: 'Montréal', borough: 'Plateau' };
  const screen = show(fixture({
    isHandDelivery: true, neighborhood, isShipping: true, packageSize: 'small',
    preferredMeetupSpots: [{ name: 'Métro Mont-Royal', category: 'metro', neighborhood }],
  }));
  expect(screen.getByText('Remise en personne')).toBeOnTheScreen();
  expect(screen.getByText('Lieux de rencontre suggérés')).toBeOnTheScreen();
  expect(screen.getByText('Métro Mont-Royal')).toBeOnTheScreen();
  expect(screen.queryByText('Livraison')).toBeNull();
  expect(screen.queryByText('Petit colis')).toBeNull();
});

it('conserve les libellés de marque explicites et le comportement du prix d’origine', () => {
  const screen = show(fixture({ brand: 'Texte ancien', brandStatus: 'unknown', originalPrice: 20 }));
  expect(screen.getByText('Marque non identifiée')).toBeOnTheScreen();
  expect(screen.queryByText('Texte ancien')).toBeNull();
  expect(screen.getByText('45 $')).toBeOnTheScreen();
  expect(screen.getByText('20 $')).toBeOnTheScreen();
});

it('conserve les attributs historiques inconnus et les informations de livraison quand elle est activée', () => {
  mockShippingEnabled = true;
  const screen = show(fixture({
    brandStatus: 'unbranded', colors: [], color: 'Couleur personnelle',
    materials: [], material: 'Matière personnelle', isShipping: true, packageSize: 'small',
  }));
  expect(screen.getByText('Sans marque')).toBeOnTheScreen();
  expect(screen.getByText('Couleur personnelle')).toBeOnTheScreen();
  expect(screen.getByText('Matière personnelle')).toBeOnTheScreen();
  expect(screen.getByText('Livraison')).toBeOnTheScreen();
  expect(screen.getByText('Tarif calculé à l’achat')).toBeOnTheScreen();
  expect(screen.getByText('Petit colis')).toBeOnTheScreen();
});
