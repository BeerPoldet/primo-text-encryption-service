export type GetEncryptDataRo =
  | {
      successful: true;
      data: {
        data1: string;
        data2: string;
      };
    }
  | {
      successful: false;
      error_code: string;
    };
