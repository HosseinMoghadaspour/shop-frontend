import { apiClient } from "./api/client";

export interface SliderItem {
  RowID: string;
  DescBut: string | null;
  ButtonColor: string | null;
  DescImage: string | null;
  Description: string | null;
  Status: boolean;
  Type: number;
  UrlImage: string | null;
  UrlSend: string | null;
}

export async function getSliders(): Promise<SliderItem[]> {
  const response = await apiClient.get<SliderItem[]>("/sliders");
  return response.data ?? [];
}
