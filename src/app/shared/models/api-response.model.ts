export interface ApiResponse<TData> {
  data: TData;
  message: string;
  succeeded: boolean;
}
