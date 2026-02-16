import './Badge.css';

const Badge = ({ children, variant = 'default', size = 'md', dot = false }) => {
    return (
        <span className={`badge badge-${variant} badge-${size}`}>
            {dot && <span className="badge-dot" />}
            {children}
        </span>
    );
};

export default Badge;
