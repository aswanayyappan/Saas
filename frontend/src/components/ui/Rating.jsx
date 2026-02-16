import { FiStar } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import './Rating.css';

const Rating = ({ value = 0, onChange, max = 5, size = 'md', readonly = false }) => {
    const stars = Array.from({ length: max }, (_, i) => i + 1);

    const handleClick = (star) => {
        if (!readonly && onChange) {
            onChange(star === value ? 0 : star);
        }
    };

    return (
        <div className={`rating rating-${size} ${readonly ? '' : 'rating-interactive'}`}>
            {stars.map((star) => (
                <button
                    key={star}
                    type="button"
                    className={`rating-star ${star <= value ? 'filled' : ''}`}
                    onClick={() => handleClick(star)}
                    disabled={readonly}
                >
                    {star <= value ? <FaStar /> : <FiStar />}
                </button>
            ))}
        </div>
    );
};

export default Rating;
