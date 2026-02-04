"use client";

import { useEffect, useMemo, useState } from "react";
import EthereumProvider from "@walletconnect/ethereum-provider";
import {
  BrowserProvider,
  Contract,
  formatUnits,
  parseUnits,
  type Eip1193Provider,
} from "ethers";

const erc20Abi = [
  "function balanceOf(address) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function transfer(address to, uint256 amount) returns (bool)",
];

export function WalletClient() {
  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;
  const tokenAddress = process.env.NEXT_PUBLIC_TOKEN_ADDRESS!;
  const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL!;
  const chainId = Number(process.env.NEXT_PUBLIC_EVM_CHAIN_ID ?? "11155111");
  const tokenSymbol = process.env.NEXT_PUBLIC_TOKEN_SYMBOL ?? "TOKEN";

  const [provider, setProvider] = useState<EthereumProvider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [decimals, setDecimals] = useState<number>(18);
  const [err, setErr] = useState<string | null>(null);

  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);

  const wcReady = useMemo(() => Boolean(projectId), [projectId]);

  async function connect() {
    try {
      setErr(null);
      if (!wcReady) {
        setErr("Missing WalletConnect Project ID.");
        return;
      }

      const wc = await EthereumProvider.init({
        projectId,
        chains: [chainId],
        optionalChains: [chainId],
        showQrModal: true,
        rpcMap: { [chainId]: rpcUrl },
      });
      await wc.enable();
      setProvider(wc);
      const accounts = (await wc.request({ method: "eth_accounts" })) as string[];
      const addr = accounts?.[0] ?? null;
      setAddress(addr);

      if (addr) {
        await fetch("/api/wallet", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ address: addr, chainId }),
        });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Wallet connect failed.");
    }
  }

  async function disconnect() {
    try {
      setErr(null);
      if (provider) await provider.disconnect();
      setProvider(null);
      setAddress(null);
      setBalance(null);
      await fetch("/api/wallet", { method: "DELETE" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Wallet disconnect failed.");
    }
  }

  async function refreshBalance() {
    if (!provider || !address) return;
    try {
      setErr(null);
      const ethersProvider = new BrowserProvider(provider as unknown as Eip1193Provider);
      const contract = new Contract(tokenAddress, erc20Abi, ethersProvider);
      const [raw, dec] = await Promise.all([
        contract.balanceOf(address) as Promise<bigint>,
        contract.decimals().catch(() => 18) as Promise<number>,
      ]);
      setDecimals(dec);
      setBalance(formatUnits(raw, dec));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load token balance.");
    }
  }

  async function sendToken() {
    if (!provider || !address) return;
    try {
      setSending(true);
      setErr(null);
      const ethersProvider = new BrowserProvider(provider as unknown as Eip1193Provider);
      const signer = await ethersProvider.getSigner();
      const contract = new Contract(tokenAddress, erc20Abi, signer);
      const tx = await contract.transfer(to, parseUnits(amount, decimals));
      await tx.wait();
      setTo("");
      setAmount("");
      await refreshBalance();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Token send failed.");
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    void refreshBalance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, address]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">WalletConnect</div>
          <div className="mt-1 text-xs text-zinc-600">
            Non-custodial. We never store private keys.
          </div>
        </div>
        {address ? (
          <button
            onClick={() => void disconnect()}
            className="rounded-xl border px-3 py-2 text-sm hover:bg-zinc-50"
          >
            Disconnect
          </button>
        ) : (
          <button
            onClick={() => void connect()}
            className="rounded-xl bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Connect
          </button>
        )}
      </div>

      {err ? <div className="text-sm text-red-700">{err}</div> : null}

      <div className="rounded-xl border p-3 text-sm">
        <div className="text-xs text-zinc-500">Address</div>
        <div className="mt-1 break-all font-mono text-xs">
          {address ?? "Not connected"}
        </div>
      </div>

      <div className="rounded-xl border p-3 text-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-500">Token balance</div>
            <div className="mt-1 text-sm font-semibold">
              {balance ?? "—"} {tokenSymbol}
            </div>
          </div>
          <button
            disabled={!address}
            onClick={() => void refreshBalance()}
            className="rounded-lg border px-2 py-1 text-xs hover:bg-zinc-50 disabled:opacity-60"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="rounded-2xl border p-3">
        <div className="text-sm font-semibold">Send {tokenSymbol}</div>
        <div className="mt-3 space-y-2">
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Recipient address"
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
            disabled={!address}
          />
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Amount (${tokenSymbol})`}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
            disabled={!address}
          />
          <button
            onClick={() => void sendToken()}
            disabled={!address || sending}
            className="w-full rounded-xl bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            {sending ? "Sending…" : `Send ${tokenSymbol}`}
          </button>
          <div className="text-xs text-zinc-500">
            TODO: “Pay for trade” flow should attach tx hash to an accepted offer transaction.
          </div>
        </div>
      </div>
    </div>
  );
}

