import React, { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { restoreAuth } from './features/auth/slices/authSlice';
import { restoreAdminAuth } from './features/admin/slices/adminAuthSlice';
import { mergeGuestCart } from './features/cart/slices/cartSlice';

export const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isInitialized: isCustomerInitialized, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );
  const { isInitialized: isAdminInitialized } = useAppSelector((state) => state.adminAuth);
  const { guestItems, isMerging } = useAppSelector((state) => state.cart);
  const mergeDispatchedRef = useRef(false);
  const mergeRetryCountRef = useRef(0);
  const MAX_MERGE_RETRIES = 2;

  useEffect(() => {
    // Restore customer auth if token exists or mark initialized
    const customerToken = localStorage.getItem('token');
    if (customerToken) {
      dispatch(restoreAuth());
    } else if (!isCustomerInitialized) {
      dispatch(restoreAuth());
    }

    // Restore admin auth if adminToken exists or mark initialized
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      dispatch(restoreAdminAuth());
    } else if (!isAdminInitialized) {
      dispatch(restoreAdminAuth());
    }
  }, [dispatch, isCustomerInitialized, isAdminInitialized]);

  useEffect(() => {
    if (!isAuthenticated) {
      mergeDispatchedRef.current = false;
      mergeRetryCountRef.current = 0;
      return;
    }

    if (
      isCustomerInitialized &&
      isAuthenticated &&
      guestItems.length > 0 &&
      !isMerging &&
      !mergeDispatchedRef.current &&
      mergeRetryCountRef.current <= MAX_MERGE_RETRIES
    ) {
      mergeDispatchedRef.current = true;
      dispatch(mergeGuestCart())
        .unwrap()
        .then(() => {
          mergeRetryCountRef.current = 0;
        })
        .catch(() => {
          mergeDispatchedRef.current = false;
          mergeRetryCountRef.current += 1;
        });
    }
  }, [dispatch, isCustomerInitialized, isAuthenticated, guestItems.length, isMerging]);

  return <Outlet />;
};

export default App;


