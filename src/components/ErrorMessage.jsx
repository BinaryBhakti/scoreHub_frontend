import React from 'react'

const ErrorMessage = ({ 
  message, 
  type = 'error', 
  onRetry, 
  onDismiss,
  showIcon = true 
}) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: '#d4edda',
          borderColor: '#c3e6cb',
          color: '#155724',
          icon: '✅'
        }
      case 'warning':
        return {
          backgroundColor: '#fff3cd',
          borderColor: '#ffeaa7',
          color: '#856404',
          icon: '⚠️'
        }
      case 'info':
        return {
          backgroundColor: '#d1ecf1',
          borderColor: '#bee5eb',
          color: '#0c5460',
          icon: 'ℹ️'
        }
      default: // error
        return {
          backgroundColor: '#f8d7da',
          borderColor: '#f5c6cb',
          color: '#721c24',
          icon: '❌'
        }
    }
  }

  const typeStyles = getTypeStyles()

  const containerStyle = {
    padding: '1rem',
    margin: '1rem 0',
    border: `1px solid ${typeStyles.borderColor}`,
    borderRadius: '8px',
    backgroundColor: typeStyles.backgroundColor,
    color: typeStyles.color,
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    position: 'relative'
  }

  const messageStyle = {
    flex: 1,
    fontWeight: '500',
    lineHeight: '1.4'
  }

  const buttonContainerStyle = {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem'
  }

  const buttonStyle = {
    padding: '0.25rem 0.75rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500'
  }

  const retryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#007bff',
    color: 'white'
  }

  const dismissButtonStyle = {
    ...buttonStyle,
    backgroundColor: 'transparent',
    color: typeStyles.color,
    border: `1px solid ${typeStyles.borderColor}`
  }

  return (
    <div style={containerStyle}>
      {showIcon && (
        <span style={{ fontSize: '1.2rem' }}>
          {typeStyles.icon}
        </span>
      )}
      <div>
        <div style={messageStyle}>{message}</div>
        {(onRetry || onDismiss) && (
          <div style={buttonContainerStyle}>
            {onRetry && (
              <button 
                onClick={onRetry}
                style={retryButtonStyle}
              >
                Try Again
              </button>
            )}
            {onDismiss && (
              <button 
                onClick={onDismiss}
                style={dismissButtonStyle}
              >
                Dismiss
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ErrorMessage
