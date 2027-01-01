export type QueryParams = Record<
  string,
  string | number | boolean | undefined
>;

export interface IAxios<B = unknown> {
  url: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  params?: QueryParams;
  data?: B;
}
