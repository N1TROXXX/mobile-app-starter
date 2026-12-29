# OurHome

- Native app in expo/ uses Expo Router, NativeWind and the generated API client; every shared-data operation is a zod-declared route in src/routes/api/public/ so installed builds keep a stable contract.
- The browser app uses TanStack Start, the same typed operations, translations and pure money/calendar helpers; keep browser UI separate from native UI so each has its own platform navigation.
- Money is whole öre in bigint/number fields; transfers move account balances but never enter income/expense totals.
- Household access is enforced by membership RLS, not UI guards. Credentials remain in generated clients; ordinary data routes act as the caller.
