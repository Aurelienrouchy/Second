it('materializes the real Expo fetch before Jest resets and enumerates its globals', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'fetch');
  expect(descriptor?.get).toBeUndefined();
  expect(descriptor?.value).toEqual(expect.any(Function));

  const preparedFetch = descriptor?.value as typeof fetch & { [key: symbol]: unknown };
  expect(preparedFetch[Symbol.for('expo.builtin')]).toBe(true);
  expect(jest.isMockFunction(preparedFetch)).toBe(false);
  expect(preparedFetch).toBe(require('expo/src/winter/fetch').fetch);

  // Runtime teardown clears the module registry before enumerating globals.
  // Keeping the resolved function avoids a new native import during that walk.
  jest.resetModules();
  const afterReset = Object.getOwnPropertyDescriptor(globalThis, 'fetch');
  expect(afterReset?.get).toBeUndefined();
  expect(afterReset?.value).toBe(preparedFetch);
});
