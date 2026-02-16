import { FiPackage } from 'react-icons/fi';
import './EmptyState.css';

const EmptyState = ({ icon: Icon = FiPackage, title = 'Nothing here yet', message = '', action }) => {
    return (
        <div className="empty-state">
            <div className="empty-state-icon">
                <Icon />
            </div>
            <h3 className="empty-state-title">{title}</h3>
            {message && <p className="empty-state-message">{message}</p>}
            {action && <div className="empty-state-action">{action}</div>}
        </div>
    );
};

export default EmptyState;
