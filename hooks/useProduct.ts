import { useQuery } from '@tanstack/react-query';

export interface ProductData {
    status: number;
    product?: {
        product_name: string;
        brands: string;
        image_front_url: string;
    };
}

const fetchProduct = async (barcode: string): Promise<ProductData> => {
    const res = await fetch(`https://ar.openfoodfacts.org/api/v2/product/${barcode}.json`);
    if (!res.ok) throw new Error('Error al conectar con la API');
    return res.json();
};

export const useProduct = (barcode: string) => {
    return useQuery<ProductData, Error>({
        queryKey: ['product', barcode],
        queryFn: () => fetchProduct(barcode),
        enabled: !!barcode,
    });
};