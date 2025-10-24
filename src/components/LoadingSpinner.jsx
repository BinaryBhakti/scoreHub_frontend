import React from 'react'

const LoadingSpinner = ({ size = 'medium', text = 'Loading...', centered = true }) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { width: '20px', height: '20px', borderWidth: '2px' }
      case 'large':
        return { width: '60px', height: '60px', borderWidth: '6px' }
      default: // medium
        return { width: '40px', height: '40px', borderWidth: '4px' }
    }
  }

  const sizeStyles = getSizeStyles()

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    ...(centered && {
      minHeight: '200px',
      width: '100%'
    })
  }

  const spinnerStyle = {
    border: `${sizeStyles.borderWidth} solid #f3f3f3`,
    borderTop: `${sizeStyles.borderWidth} solid #007bff`,
    borderRadius: '50%',
    width: sizeStyles.width,
    height: sizeStyles.height,
    animation: 'spin 1s linear infinite'
  }

  const textStyle = {
    color: '#666',
    fontSize: size === 'small' ? '0.9rem' : '1rem',
    fontWeight: '500'
  }

  return (
    <div style={containerStyle}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      <div style={spinnerStyle}></div>
      {text && <div style={textStyle}>{text}</div>}
    </div>
  )
}

export default LoadingSpinner
