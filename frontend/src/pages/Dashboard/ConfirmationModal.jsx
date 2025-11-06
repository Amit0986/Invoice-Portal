import React from 'react';
import './ConfirmationModal.css';

const ConfirmationModal = ({ message, onConfirm, onCancel }) => {
    return (
        <div className="confirmation-modal-overlay">
            <div className="confirmation-modal">
                <div className="confirmation-modal-icon">
                    <img src="/approval-symbol.png" alt="Approval Symbol" width="48" height="48" />
                </div>
                <p>{message}</p>
                <div className="confirmation-modal-buttons">
                    <button onClick={onConfirm} className="confirm-btn">Yes</button>
                    <button onClick={onCancel} className="cancel-btn">No</button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
