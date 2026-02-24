export type RootStackParamList = {
  Home: undefined;
  Scanner: undefined;
  Preview: {
    scannedImageUris: string[];
    existingPdfPath?: string;
  };
};

export interface ScannedDocument {
  id: string;
  name: string;
  pdfPath: string;
  pageCount: number;
  createdAt: number;
  thumbnailUri?: string;
}
