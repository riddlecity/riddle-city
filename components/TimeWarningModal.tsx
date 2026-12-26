interface TimeWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  warning: {
    message: string;
    severity: 'high' | 'medium' | 'low';
    closedCount: number;
    closingSoonCount: number;
    openingSoonCount: number;
    isBankHoliday: boolean;
    closingSoonDetails: Array<{ riddleNumber: string; closingTime: string; hoursLeft?: number }>;
    closedDetails: Array<{ riddleNumber: string; hoursUntilOpen?: number; opensAt?: string; closedToday?: boolean }>;
    openingSoonDetails: Array<{ riddleNumber: string; opensAt: string; hoursUntilOpen?: number }>;
    schedule?: Array<{ riddleNumber: string; hours: string }>;
  };
}

export default function TimeWarningModal({ 
  isOpen, 
  onClose, 
  onContinue, 
  warning 
}: TimeWarningModalProps) {
  if (!isOpen) return null;

  const getSeverityStyles = () => {
    switch (warning.severity) {
      case 'high':
        return {
          background: 'bg-gradient-to-br from-red-900/90 via-red-950/85 to-orange-950/90',
          border: 'border-red-400/30',
          buttonContinue: 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700',
          buttonBack: 'bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/40',
          icon: '🚨',
          textColor: 'text-red-100',
          heading: 'text-white'
        };
      case 'medium':
        return {
          background: 'bg-gradient-to-br from-yellow-900/95 to-orange-950/95',
          border: 'border-yellow-500/50',
          buttonContinue: 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700',
          buttonBack: 'bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/40',
          icon: '⚠️',
          textColor: 'text-yellow-100',
          heading: 'text-white'
        };
      default:
        return {
          background: 'bg-gradient-to-br from-blue-900/95 to-blue-950/95',
          border: 'border-blue-500/50',
          buttonContinue: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700',
          buttonBack: 'bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/40',
          icon: 'ℹ️',
          textColor: 'text-blue-100',
          heading: 'text-white'
        };
    }
  };

  const styles = getSeverityStyles();
  const hasIssues = warning.closedCount + warning.closingSoonCount + warning.openingSoonCount > 0;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className={`max-w-md w-full ${styles.background} border-2 ${styles.border} rounded-xl p-5 shadow-2xl max-h-[85vh] overflow-y-auto backdrop-blur-md`}>
        <div className="text-center mb-4">
          <div className="text-4xl mb-2 animate-pulse">{styles.icon}</div>
          <h3 className={`text-xl font-bold ${styles.heading} mb-3 tracking-tight`}>
            {hasIssues ? 'Location Hours Notice' : "Today's Opening Times"}
          </h3>
          <p className={`text-base ${styles.textColor} leading-relaxed font-medium`}>
            {warning.message}
          </p>
        </div>

        {warning.isBankHoliday && (
          <p className="text-center text-sm text-white/80 mb-4">🏦 Bank holiday today: opening times may differ</p>
        )}

        {/* Location Status Info */}
        {(warning.closedCount > 0 || warning.closingSoonCount > 0 || warning.openingSoonCount > 0) && (
          <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/10">
            <div className={`text-sm ${styles.textColor} leading-relaxed space-y-3`}>
              <p className="opacity-90">
                You can still start your adventure, but some locations may not be accessible right now.
              </p>
              
              {/* Closed Locations Details */}
              {warning.closedDetails.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-white">Currently Closed:</p>
                  {warning.closedDetails.map((detail, index) => (
                    <div key={index} className="flex items-start gap-2 pl-2">
                      <span className="text-red-400">🔒</span>
                      <div className="flex-1">
                        <span className="font-medium">Riddle {detail.riddleNumber}</span>
                        {detail.closedToday ? (
                          <span className="text-white/70 text-xs ml-2">
                            (Not open today)
                          </span>
                        ) : detail.opensAt ? (
                          <span className="text-white/70 text-xs ml-2">
                            (Now closed - Opens at {detail.opensAt})
                          </span>
                        ) : (
                          <span className="text-white/70 text-xs ml-2">
                            (Now closed)
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Opening Soon Locations Details */}
              {warning.openingSoonDetails.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-white">Opening Soon:</p>
                  {warning.openingSoonDetails.map((detail, index) => (
                    <div key={index} className="flex items-start gap-2 pl-2">
                      <span className="text-green-400">🔓</span>
                      <div className="flex-1">
                        <span className="font-medium">Riddle {detail.riddleNumber}</span>
                        {detail.hoursUntilOpen !== undefined && (
                          <span className="text-white/70 text-xs ml-2">
                            (Opens in {detail.hoursUntilOpen < 1 
                              ? `${Math.round(detail.hoursUntilOpen * 60)} minutes`
                              : `${Math.round(detail.hoursUntilOpen)} hour${Math.round(detail.hoursUntilOpen) > 1 ? 's' : ''}`
                            })
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Closing Soon Locations Details */}
              {warning.closingSoonDetails.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-white">Closing Soon:</p>
                  {warning.closingSoonDetails.map((detail, index) => (
                    <div key={index} className="flex items-start gap-2 pl-2">
                      <span className="text-yellow-400">⏰</span>
                      <div className="flex-1">
                        <span className="font-medium">Riddle {detail.riddleNumber}</span>
                        {detail.hoursLeft !== undefined && (
                          <span className="text-white/70 text-xs ml-2">
                            ({detail.hoursLeft < 1 
                              ? `${Math.round(detail.hoursLeft * 60)} minutes left`
                              : `${Math.round(detail.hoursLeft)} hour${Math.round(detail.hoursLeft) > 1 ? 's' : ''} left`
                            })
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {!!warning.schedule?.length && (
          <ul className="bg-black/30 rounded-xl px-4 py-2 mb-4 border border-white/10 text-sm divide-y divide-white/10">
            {warning.schedule.map((item) => (
              <li key={item.riddleNumber} className="flex justify-between gap-3 py-1.5">
                <span className="text-white/70">Riddle {item.riddleNumber}</span>
                <span className="text-white font-medium">{item.hours}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className={`flex-1 ${styles.buttonBack} text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 border`}
          >
            Go Back
          </button>
          <button
            onClick={onContinue}
            className={`flex-1 ${styles.buttonContinue} text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl`}
          >
            {hasIssues ? 'Continue Anyway' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
