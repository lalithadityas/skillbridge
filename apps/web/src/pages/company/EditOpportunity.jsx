import { useParams } from 'react-router-dom';
import { useOpportunity } from '@/hooks/useData';
import PageQueryState from '@/components/shared/PageQueryState';
import OpportunityForm from '@/features/opportunities/OpportunityForm';

export default function EditOpportunity() {
  const { id } = useParams();
  const { data: opp, isLoading, isError, error, refetch } = useOpportunity(id);

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
      <OpportunityForm existingOpportunity={opp} isEdit />
    </PageQueryState>
  );
}
