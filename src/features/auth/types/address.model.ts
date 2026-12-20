/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

export interface IAddress {
  st_line_1: string;
  st_line_2?: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
  is_billing_address: boolean;
}
