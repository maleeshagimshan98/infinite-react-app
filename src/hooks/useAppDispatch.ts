/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store/store';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
