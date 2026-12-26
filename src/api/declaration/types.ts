/** `GET /api/declaration`: the declaration and indemnity every application confirms. */
export interface Declaration {
  version: string;
  title: string;
  /** The checkbox label. */
  confirmationLabel: string;
  /** Paragraphs separated by a blank line. */
  text: string;
  minDescriptionLength: number;
  maxDescriptionLength: number;
}
