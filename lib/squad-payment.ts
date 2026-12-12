interface SquadWidgetConfig {
  key: string
  email: string
  amount: number // in kobo
  currency_code: string
  transaction_ref?: string
  callback_url?: string
  customer_name?: string
  payment_channels?: string[]
  metadata?: Record<string, any>
  pass_charge?: boolean
  onSuccess?: (response: any) => void
  onClose?: () => void
  onLoad?: () => void
}

// Squad widget integration for client-side payments
export function initializeSquadWidget(config: SquadWidgetConfig) {
  // Ensure Squad script is loaded
  if (typeof window !== "undefined" && !(window as any).squad) {
    throw new Error("Squad widget script not loaded. Please include the Squad script in your HTML.")
  }

  const squadInstance = new (window as any).squad({
    key: config.key,
    email: config.email,
    amount: config.amount,
    currency_code: config.currency_code,
    transaction_ref: config.transaction_ref,
    callback_url: config.callback_url,
    customer_name: config.customer_name,
    payment_channels: config.payment_channels,
    metadata: config.metadata,
    pass_charge: config.pass_charge || false,
    onSuccess: config.onSuccess || (() => console.log("Payment successful")),
    onClose: config.onClose || (() => console.log("Widget closed")),
    onLoad: config.onLoad || (() => console.log("Widget loaded successfully")),
  })

  squadInstance.setup()
  squadInstance.open()

  return squadInstance
}

// Server-side payment verification
export async function verifySquadPayment(transactionRef: string) {
  const response = await fetch(`https://api-d.squadco.com/transaction/verify/${transactionRef}`, {
    headers: {
      Authorization: `Bearer ${process.env.SQUAD_SECRET_KEY}`,
    },
  })

  if (!response.ok) {
    throw new Error("Failed to verify payment")
  }

  return response.json()
}

// Generate unique transaction reference
export function generateTransactionRef(): string {
  return `WCF_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}
