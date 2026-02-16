import './Loader.css';

const Loader = ({ size = 'md', text = '' }) => {
    return (
        <div className={`loader-container loader-${size}`}>
            <div className="loader-spinner">
                <div className="loader-ring" />
                <div className="loader-ring" />
                <div className="loader-ring" />
            </div>
            {text && <p className="loader-text">{text}</p>}
        </div>
    );
};

// Skeleton loader for placeholders
export const Skeleton = ({ width = '100%', height = '20px', radius = 'var(--radius-md)' }) => (
    <div
        className="skeleton"
        style={{ width, height, borderRadius: radius }}
    />
);

export default Loader;
