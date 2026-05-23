import { useQuery } from '@tanstack/react-query';

export interface Nutriments {
  energy_100g?: number;
  energy_kcal_100g?: number;
  fat_100g?: number;
  saturated_fat_100g?: number;
  carbohydrates_100g?: number;
  sugars_100g?: number;
  fiber_100g?: number;
  proteins_100g?: number;
  salt_100g?: number;
  sodium_100g?: number;
}

export interface ProductDetail {
  code: string;
  product_name?: string;
  brands?: string;
  categories?: string;
  quantity?: string;
  image_front_url?: string;
  image_url?: string;
  nutriscore_grade?: string;
  nova_group?: number;
  ecoscore_grade?: string;
  ingredients_text?: string;
  allergens_tags?: string[];
  allergens?: string;
  nutriments?: Nutriments;
  serving_size?: string;
  countries?: string;
  labels?: string;
}

export interface ProductDetailResponse {
  status: number;
  product: ProductDetail;
}

const fetchProductDetail = async (code: string): Promise<ProductDetailResponse> => {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}?fields=code,product_name,brands,categories,quantity,image_front_url,image_url,nutriscore_grade,nova_group,ecoscore_grade,ingredients_text,allergens_tags,allergens,nutriments,serving_size,countries,labels`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'DigitalEpicurean - Expo Mobile App - Version 1.0.0',
    },
  });

  if (!response.ok) throw new Error('No se pudo obtener la información del producto');
  return response.json();
};

export const useProductDetail = (code: string) => {
  return useQuery<ProductDetailResponse, Error>({
    queryKey: ['productDetail', code],
    queryFn: () => fetchProductDetail(code),
    enabled: !!code,
    staleTime: 5 * 60 * 1000,
  });
};
