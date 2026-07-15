import { useDispatch, useSelector } from 'react-redux';

export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;

export const useAuth = () => useAppSelector((state) => state.auth);
export const useAdminAuth = () => useAppSelector((state) => state.adminAuth);
export const useTheme = () => useAppSelector((state) => state.theme);
export const useLoader = () => useAppSelector((state) => state.loader);
