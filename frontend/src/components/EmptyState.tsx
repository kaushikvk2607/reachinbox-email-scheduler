interface EmptyStateProps {
  message: string;
}

export const EmptyState = ({ message }: EmptyStateProps) => {
  return (
    <div className="flex justify-center items-center py-12">
      <p className="text-gray-400 text-lg">{message}</p>
    </div>
  );
};
