import { WalletClient } from "./wallet-client";

export default async function WalletSettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Wallet</h1>

      <div className="rounded-2xl border bg-white p-4">
        <WalletClient />
      </div>

      <div className="rounded-2xl border bg-white p-4 text-sm text-zinc-600">
        <div className="font-semibold text-zinc-900">New to crypto?</div>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Install a wallet (MetaMask, Rainbow, Coinbase Wallet, etc.).</li>
          <li>Connect via WalletConnect (we never see your private keys).</li>
          <li>Use a testnet + faucet for MVP testing (Phase 2: mainnet).</li>
        </ul>
      </div>
    </div>
  );
}

