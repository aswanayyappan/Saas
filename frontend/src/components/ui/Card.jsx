import { motion } from 'framer-motion';
import './Card.css';

const Card = ({ children, className = '', hover = true, padding = true, onClick, ...props }) => {
    return (
        <motion.div
            className={`card ${hover ? 'card-hover' : ''} ${padding ? 'card-padded' : ''} ${className}`}
            whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
            onClick={onClick}
            {...props}
        >
            {children}
        </motion.div>
    );
};

export default Card;
