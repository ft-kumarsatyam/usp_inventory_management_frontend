import { Button, CardWrapper, Column, Typography } from '@/components';

const ScanbarCode = () => {
  return (
    <CardWrapper className=" flex-1">
      <Column className="gap-3 items-start">
        <Typography color="text-stone" variant="sm">
          Scan Barcode
        </Typography>
        <Button text="Scan Barcode" icon="BarCode02Icon" />
      </Column>
    </CardWrapper>
  );
};

export default ScanbarCode;
