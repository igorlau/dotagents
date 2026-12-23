export interface CompressRecord {
  after: number;
  before: number;
  kind: string;
  time: string;
}

export function appendRecord(record: CompressRecord): void;
export function readRecords(): CompressRecord[];
