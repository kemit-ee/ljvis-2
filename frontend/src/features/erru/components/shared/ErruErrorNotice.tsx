import { useTranslation } from 'react-i18next';
import { Alert, Text } from '@tedi-design-system/react/tedi';
import type { ErruErrorType } from '../../types';

const ERRU_ERROR_TYPES: ErruErrorType[] = [
  'error_notification',
  'no_response',
  'error_notification_sent',
  'answer_expired',
  'answer_rejected',
];

/**
 * Why a CGR or CTUD request ended in error, in plain Estonian. The Hub's own statusCode and statusMessage are shown
 * underneath as technical detail, they are never the message itself.
 */
export function ErruErrorNotice({
  kind,
  type,
  code,
  message,
}: {
  kind: 'cgr' | 'ctud';
  type: ErruErrorType;
  code?: string | null;
  message?: string | null;
}) {
  const { t } = useTranslation();
  const key = `erru.${kind}.error`;
  const known = ERRU_ERROR_TYPES.includes(type);
  return (
    <Alert type="danger" className="mb-1">
      <Text modifiers="bold">{t(known ? `${key}.${type}.title` : `${key}.unknown.title`)}</Text>
      <Text>{t(known ? `${key}.${type}.text` : `${key}.unknown.text`)}</Text>
      {(code || message) && (
        <Text color="secondary">
          {t(`${key}.hubDetail`)}
          {code && (
            <>
              {': '}
              <span className="cgr-error-code">{code}</span>
              {' ('}
              {t(`${key}.codes.${code}`, { defaultValue: code })}
              {')'}
            </>
          )}
          {message && (
            <>
              {' — '}
              <span className="cgr-error-message">{message}</span>
            </>
          )}
        </Text>
      )}
    </Alert>
  );
}
