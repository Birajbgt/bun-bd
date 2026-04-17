export interface PendingTransactionCounts {
    manual: number;
    wallet: number;
    esewa: number;
    connectIps: number;
    manualLatestAt: Date | null;
    walletLatestAt: Date | null;
    esewaLatestAt: Date | null;
    connectIpsLatestAt: Date | null;
}
