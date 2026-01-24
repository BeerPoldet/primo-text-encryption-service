export type GetDecryptDataRo =
  | {
      successful: true;
      payload: string;
    }
  | {
      successful: false;
      error_code: string;
    };
