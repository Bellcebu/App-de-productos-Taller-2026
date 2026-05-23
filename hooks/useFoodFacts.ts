import { useQuery } from '@tanstack/react-query';

export interface FoodProduct {
  code: string;
  product_name?: string;
  brands?: string;
  image_front_url?: string;
  image_url?: string;
}

export interface SearchResponse {
  count: number;
  page: number;
  page_count: number;
  page_size: number;
  products: FoodProduct[];
}

const fetchFoodFacts = async (type: 'category' | 'brand' | 'label', value: string, subdomain: string): Promise<SearchResponse> => {
  if (!value) return { count: 0, page: 1, page_count: 0, page_size: 0, products: [] };

  let url = '';
  const queryVal = encodeURIComponent(value.toLowerCase().trim().replace(/\s+/g, '-'));

  if (type === 'category') {
    url = `https://${subdomain}.openfoodfacts.org/api/v2/search?categories_tags_en=${queryVal}&fields=code,product_name,brands,image_front_url,image_url&page_size=12&lc=es`;
  } else if (type === 'brand') {
    url = `https://${subdomain}.openfoodfacts.org/api/v2/search?brands_tags=${queryVal}&fields=code,product_name,brands,image_front_url,image_url&page_size=12&lc=es`;
  } else if (type === 'label') {
    url = `https://${subdomain}.openfoodfacts.org/api/v2/search?labels_tags=${queryVal}&fields=code,product_name,brands,image_front_url,image_url&page_size=12&lc=es`;
  }

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'DigitalEpicurean - Expo Mobile App - Version 1.0.0',
    },
  });

  if (!response.ok) {
    throw new Error('Error al conectar con la base de datos pública');
  }

  return response.json();
};

export const useFoodFacts = (type: 'category' | 'brand' | 'label', value: string, subdomain: string = 'ar') => {
  return useQuery<SearchResponse, Error>({
    queryKey: ['foodFacts', type, value, subdomain],
    queryFn: () => fetchFoodFacts(type, value, subdomain),
    enabled: !!value,
  });
};
