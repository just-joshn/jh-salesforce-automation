import type { components as AuthComponents } from '../generated/auth';
import type { components as BasketComponents } from '../generated/shopper-baskets';
import type { components as CustomerComponents } from '../generated/shopper-customers';
import type { components as OrderComponents } from '../generated/shopper-orders';
import type { components as SearchComponents } from '../generated/shopper-search';

export type TokenResponse = AuthComponents['schemas']['TokenResponse'];

export type Basket = BasketComponents['schemas']['Basket'];
export type Shipment = BasketComponents['schemas']['Shipment'];

export type Order = OrderComponents['schemas']['Order'];

export type Customer = CustomerComponents['schemas']['Customer'];
export type CustomerAddress = CustomerComponents['schemas']['CustomerAddress'];
export type CustomerProductList = CustomerComponents['schemas']['CustomerProductList'];
export type CustomerProductListItem = CustomerComponents['schemas']['CustomerProductListItem'];
export type CustomerOrderResult = CustomerComponents['schemas']['CustomerOrderResult'];

export type ProductSearchResult = SearchComponents['schemas']['ProductSearchResult'];
export type SearchSuggestionResult = SearchComponents['schemas']['SuggestionResult'];
