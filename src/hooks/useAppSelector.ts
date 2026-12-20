/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';

export const useAppSelector = useSelector.withTypes<RootState>();
