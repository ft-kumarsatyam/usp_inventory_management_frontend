'use client';
import { Column, Icon, Row, Typography } from '../atoms';

interface NoContentProps {
  icon?: string;
  title?: string;
  subtitle?: string;
}
const NoContent = ({
  icon = 'FileEmpty01Icon',
  title = 'No records found',
  subtitle = '',
}: NoContentProps) => {
  return (
    <Column className="items-center gap-2 py-4">
      <Row className="justify-center w-16 h-16 rounded-full bg-mist">
        <Icon name={icon} size={32} className="text-stone" />
      </Row>
      <Column className="items-center ">
        <Typography variant="lg" color="text-slate" className="font-semibold">
          {title}
        </Typography>
        <Typography variant="sm" color="text-stone">
          {subtitle}
        </Typography>
      </Column>
    </Column>
  );
};
export default NoContent;
