import './ErrorMessage.css';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="error-message">
      <div className="error-message-icon">⚠️</div>
      <p className="error-message-text">{message}</p>
      {onRetry && (
        <button type="button" className="error-message-retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
