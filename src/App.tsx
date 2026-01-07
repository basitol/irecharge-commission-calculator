import {useState} from 'react';
import {Progress} from './components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './components/ui/select';
import {Input} from './components/ui/input';
import {Checkbox} from './components/ui/checkbox';

// TypeScript types for the commission structure
type PaymentMethodConfig = {
  percentageFee: number;
  baseFee: number;
  capAmount: number | null;
};

type PaymentMethods = {
  card: PaymentMethodConfig;
  bankTransfer: PaymentMethodConfig;
  ussd: PaymentMethodConfig;
  wallet: PaymentMethodConfig;
};

type Tier = {
  name: string;
  description: string;
  paymentMethods: PaymentMethods;
};

type CommissionData = {
  tiers: {
    standard: Tier;
    silver: Tier;
    gold: Tier;
    platinum: Tier;
  };
  minimumFee: number;
  refundPolicy: {
    feesReturned: boolean;
    description: string;
  };
};

type TierKey = keyof CommissionData['tiers'];
type PaymentMethodKey = keyof PaymentMethods;

type FeeResult = {
  baseFee: number;
  percentageFee: number;
  totalFee: number;
  merchantReceives: number;
  rate: number;
};

const commissionData: CommissionData = {
  tiers: {
    standard: {
      name: 'Standard',
      description: 'For new merchants',
      paymentMethods: {
        card: {
          percentageFee: 1.5,
          baseFee: 50,
          capAmount: null,
        },
        bankTransfer: {
          percentageFee: 1.0,
          baseFee: 30,
          capAmount: 2000,
        },
        ussd: {
          percentageFee: 0.8,
          baseFee: 40,
          capAmount: null,
        },
        wallet: {
          percentageFee: 0.5,
          baseFee: 20,
          capAmount: 1000,
        },
      },
    },
    silver: {
      name: 'Silver',
      description: 'For merchants processing ₦5M+ monthly',
      paymentMethods: {
        card: {
          percentageFee: 1.3,
          baseFee: 50,
          capAmount: null,
        },
        bankTransfer: {
          percentageFee: 0.8,
          baseFee: 25,
          capAmount: 1500,
        },
        ussd: {
          percentageFee: 0.6,
          baseFee: 35,
          capAmount: null,
        },
        wallet: {
          percentageFee: 0.4,
          baseFee: 15,
          capAmount: 800,
        },
      },
    },
    gold: {
      name: 'Gold',
      description: 'For merchants processing ₦20M+ monthly',
      paymentMethods: {
        card: {
          percentageFee: 1.1,
          baseFee: 40,
          capAmount: null,
        },
        bankTransfer: {
          percentageFee: 0.6,
          baseFee: 20,
          capAmount: 1000,
        },
        ussd: {
          percentageFee: 0.5,
          baseFee: 30,
          capAmount: null,
        },
        wallet: {
          percentageFee: 0.3,
          baseFee: 10,
          capAmount: 500,
        },
      },
    },
    platinum: {
      name: 'Platinum',
      description: 'For enterprise merchants processing ₦100M+ monthly',
      paymentMethods: {
        card: {
          percentageFee: 0.9,
          baseFee: 30,
          capAmount: null,
        },
        bankTransfer: {
          percentageFee: 0.4,
          baseFee: 15,
          capAmount: 800,
        },
        ussd: {
          percentageFee: 0.4,
          baseFee: 25,
          capAmount: null,
        },
        wallet: {
          percentageFee: 0.2,
          baseFee: 10,
          capAmount: 300,
        },
      },
    },
  },
  minimumFee: 10,
  refundPolicy: {
    feesReturned: true,
    description: 'Full fees returned on refunds',
  },
};

const calculateFees = (
  amount: number,
  paymentMethod: PaymentMethodKey,
  tier: TierKey,
): FeeResult => {
  if (amount <= 0) {
    return {
      baseFee: 0,
      percentageFee: 0,
      totalFee: 0,
      merchantReceives: 0,
      rate: 0,
    };
  }

  const config = commissionData.tiers[tier].paymentMethods[paymentMethod];
  const percentageFee = (amount * config.percentageFee) / 100;
  let totalFee = config.baseFee + percentageFee;

  // Apply cap if applicable
  if (config.capAmount && totalFee > config.capAmount) {
    totalFee = config.capAmount;
  }

  totalFee = Math.max(totalFee, commissionData.minimumFee);

  return {
    baseFee: config.baseFee,
    percentageFee: percentageFee,
    totalFee: totalFee,
    merchantReceives: amount - totalFee,
    rate: config.percentageFee,
  };
};

function App() {
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('card');
  const [tier, setTier] = useState<TierKey>('standard');
  const [isRefund, setIsRefund] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [compareMode, setCompareMode] = useState(false);

  const fees = calculateFees(amount || 0, paymentMethod, tier);

  return (
    <div>
      <h1>Commission Calculator Widget</h1>

      <div className='flex flex-col gap-2'>
        <label>Transaction Amount</label>
        <Input
          type='number'
          value={amount}
          onChange={e =>
            setAmount(e.target.value === '' ? '' : Number(e.target.value))
          }
          min={0}
        />

        {/* {amount > 0 && (

        )} */}

        <label>Payment Method</label>
        <Select
          value={paymentMethod}
          onValueChange={v => setPaymentMethod(v as PaymentMethodKey)}>
          <SelectTrigger className='text-white'>
            <SelectValue placeholder='Select a payment method' />
          </SelectTrigger>
          <SelectContent className='bg-black text-white'>
            <SelectItem value='card'>Card</SelectItem>
            <SelectItem value='bankTransfer'>Bank Transfer</SelectItem>
            <SelectItem value='ussd'>USSD</SelectItem>
            <SelectItem value='wallet'>Wallet</SelectItem>
          </SelectContent>
        </Select>

        <label>Merchant Tier</label>
        <Select value={tier} onValueChange={v => setTier(v as TierKey)}>
          <SelectTrigger className='text-white'>
            <SelectValue placeholder='Select a merchant tier' />
          </SelectTrigger>
          <SelectContent className='bg-black text-white'>
            <SelectItem value='standard'>Standard</SelectItem>
            <SelectItem value='silver'>Silver</SelectItem>
            <SelectItem value='gold'>Gold</SelectItem>
            <SelectItem value='platinum'>Platinum</SelectItem>
          </SelectContent>
        </Select>

        <label>Refund</label>
        <Checkbox
          checked={isRefund}
          onCheckedChange={checked =>
            setIsRefund(checked === 'indeterminate' ? false : checked)
          }
        />

        <div>
          <div>
            <h2>Fee Breakdown</h2>
            <p>Base Fee: ₦{fees.baseFee.toFixed(2)}</p>
          </div>

          <div>
            <p>
              Percentage Fee ({fees.rate}%): ₦{fees.percentageFee.toFixed(2)}
            </p>
          </div>

          <div>
            <p>
              Total Fee: ₦
              {isRefund ? '0.00 (refunded)' : fees.totalFee.toFixed(2)}
            </p>
          </div>

          <div>
            <p>
              Merchant Receives: ₦
              {isRefund
                ? (amount || 0).toFixed(2)
                : fees.merchantReceives.toFixed(2)}
            </p>
          </div>

          <div>
            <p>Rate: {fees.rate.toFixed(2)}%</p>
          </div>
        </div>

        {amount && amount > 0 && (
          <div>
            <h2>Visual Split</h2>
            <Progress
              value={isRefund ? 100 : ((amount - fees.totalFee) / amount) * 100}
            />
            <p>
              Merchant keeps:{' '}
              {isRefund
                ? '100.0'
                : (((amount - fees.totalFee) / amount) * 100).toFixed(1)}
              %
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
