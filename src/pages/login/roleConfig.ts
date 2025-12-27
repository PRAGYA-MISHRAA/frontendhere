export const ROLE_CONFIG = {
  STORE: {
    label: 'Store',
    storeCode: 'RM-MUM-01',
    redirect: '/store',
  },
  MERCH: {
    label: 'Merchandising',
    storeCode: 'RM-MUM-MERCH',
    redirect: '/merch',
  },
  PRODUCTION: {
    label: 'Production',
    storeCode: 'RM-MUM-PROD',
    redirect: '/production',
  },
  ADMIN: {
    label: 'Admin',
    storeCode: 'ADMIN',
    redirect: '/admin',
  },
} as const;
