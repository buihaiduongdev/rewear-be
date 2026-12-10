export type TApiSuccessResponse<T = unknown> = {
  statusCode: number;
  message: string;
  data: T;
};
