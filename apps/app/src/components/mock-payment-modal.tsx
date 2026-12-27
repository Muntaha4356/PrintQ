"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AlertIcon, XIcon } from "./icons";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { formatPKR, PAYMENT_LABELS } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

interface MockPaymentModalProps {
  method: PaymentMethod;
  amount: number;
  paying: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

export function MockPaymentModal({
  method,
  amount,
  paying,
  error,
  onCancel,
  onConfirm,
}: MockPaymentModalProps) {
  const isCard = method === "card";
  const methodLabel = PAYMENT_LABELS[method];

  const [holderName, setHolderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [walletPhone, setWalletPhone] = useState("");
  const [walletPin, setWalletPin] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !paying) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, paying]);

  const fillDemoDetails = () => {
    if (isCard) {
      setHolderName("Demo Student");
      setCardNumber("0000 0000 0000 0000");
      setExpiry("12/30");
      setCvv("000");
    } else {
      setWalletPhone("0300-0000000");
      setWalletPin("0000");
    }
    setFormError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (paying) return;

    const complete = isCard
      ? holderName.trim() && cardNumber.trim() && expiry.trim() && cvv.trim()
      : walletPhone.trim() && walletPin.trim();

    if (!complete) {
      setFormError("Fill in the made-up fields above to continue.");
      return;
    }
    setFormError(null);
    onConfirm();
  };

  const modal = (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-foreground/45 backdrop-blur-sm"
        onClick={paying ? undefined : onCancel}
      />

      <Card className="page-slide-enter relative z-10 w-full max-w-md overflow-hidden border-border/80 p-0 shadow-2xl">
        <div className="relative h-20 overflow-hidden bg-gradient-to-br from-[#14151A] via-[#0A6F8E] to-primary">
          <button
            type="button"
            onClick={onCancel}
            disabled={paying}
            aria-label="Close payment dialog"
            className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-card/40 bg-card/20 text-primary-foreground backdrop-blur transition hover:bg-card/35 disabled:opacity-40"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 pb-6 pt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
            Mock payment
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground">
            Pay with {methodLabel}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Amount due:{" "}
            <span className="font-semibold text-foreground">{formatPKR(amount)}</span>
          </p>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#F2B84B]/50 bg-[#FBF0D2]/70 px-3.5 py-3 text-xs leading-relaxed text-[#6B4A0F]">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Demo only.</strong> This is a simulated payment — do not enter real card,
              wallet, or PIN details. Nothing you type here is sent or stored; any made-up values
              will work.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {isCard ? (
              <>
                <div>
                  <label className={LABEL} htmlFor="mock-card-name">
                    Cardholder name
                  </label>
                  <Input
                    id="mock-card-name"
                    className="mt-1.5"
                    autoComplete="off"
                    value={holderName}
                    onChange={(e) => {
                      setHolderName(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="Name on card"
                  />
                </div>
                <div>
                  <label className={LABEL} htmlFor="mock-card-number">
                    Card number
                  </label>
                  <Input
                    id="mock-card-number"
                    className="mt-1.5"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cardNumber}
                    onChange={(e) => {
                      setCardNumber(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="0000 0000 0000 0000"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL} htmlFor="mock-card-expiry">
                      Expiry
                    </label>
                    <Input
                      id="mock-card-expiry"
                      className="mt-1.5"
                      autoComplete="off"
                      value={expiry}
                      onChange={(e) => {
                        setExpiry(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className={LABEL} htmlFor="mock-card-cvv">
                      CVV
                    </label>
                    <Input
                      id="mock-card-cvv"
                      className="mt-1.5"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={4}
                      value={cvv}
                      onChange={(e) => {
                        setCvv(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="•••"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className={LABEL} htmlFor="mock-wallet-phone">
                    {methodLabel} mobile number
                  </label>
                  <Input
                    id="mock-wallet-phone"
                    className="mt-1.5"
                    type="tel"
                    autoComplete="off"
                    value={walletPhone}
                    onChange={(e) => {
                      setWalletPhone(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="0300-0000000"
                  />
                </div>
                <div>
                  <label className={LABEL} htmlFor="mock-wallet-pin">
                    {methodLabel} PIN
                  </label>
                  <Input
                    id="mock-wallet-pin"
                    className="mt-1.5"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    value={walletPin}
                    onChange={(e) => {
                      setWalletPin(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="••••"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={fillDemoDetails}
                disabled={paying}
                className="text-xs font-medium text-primary underline underline-offset-4 transition hover:text-primary/80 disabled:opacity-50"
              >
                Fill sample details
              </button>
              <span className="text-[11px] text-muted-foreground">No real payment is made.</span>
            </div>

            {(formError || error) && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError ?? error}</span>
              </div>
            )}

            <div className="flex gap-2 border-t border-border/70 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={paying}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={paying} className="flex-1">
                {paying ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                    Processing…
                  </>
                ) : (
                  `Pay ${formatPKR(amount)}`
                )}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}
