import { WalletIcon } from './WalletIcon';

export function Brand() {
  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-light-primary text-light-on-primary sm:h-10 sm:w-10">
        <WalletIcon />
      </span>
      <div>
        <p className="font-headline text-title-md text-light-on-surface sm:text-headline-md">Finanças Pessoais</p>
        <p className="font-body text-body-sm text-light-on-surface-variant">Controle manual mensal</p>
      </div>
    </div>
  );
}
