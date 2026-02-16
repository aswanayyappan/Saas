import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiMapPin, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateProfile, updatePassword, addAddress, deleteAddress } from '../services/authService';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import './Profile.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
    const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
    const [addressForm, setAddressForm] = useState({ street: '', city: '', state: '', zipCode: '', country: '' });
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [addingAddress, setAddingAddress] = useState(false);
    const [showAddAddress, setShowAddAddress] = useState(false);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            const { data } = await updateProfile(profileForm);
            updateUser(data.data || data.user || profileForm);
            toast.success('Profile updated!');
        } catch (err) {
            toast.error(err.message || 'Failed to update');
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setSavingPassword(true);
        try {
            await updatePassword(passwordForm);
            toast.success('Password updated!');
            setPasswordForm({ currentPassword: '', newPassword: '' });
        } catch (err) {
            toast.error(err.message || 'Failed to update password');
        } finally {
            setSavingPassword(false);
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        setAddingAddress(true);
        try {
            const { data } = await addAddress(addressForm);
            updateUser(data.data || data.user || data);
            toast.success('Address added!');
            setAddressForm({ street: '', city: '', state: '', zipCode: '', country: '' });
            setShowAddAddress(false);
        } catch (err) {
            toast.error(err.message || 'Failed to add address');
        } finally {
            setAddingAddress(false);
        }
    };

    const handleDeleteAddress = async (addressId) => {
        try {
            await deleteAddress(addressId);
            const newAddresses = (user?.addresses || []).filter((a) => a._id !== addressId);
            updateUser({ addresses: newAddresses });
            toast.success('Address removed');
        } catch (err) {
            toast.error(err.message || 'Failed to delete');
        }
    };

    return (
        <div className="profile-page container">
            <h1 className="profile-title">My Profile</h1>

            <div className="profile-grid">
                {/* Profile Card */}
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="profile-card">
                        <div className="profile-avatar-section">
                            <div className="profile-avatar-lg">
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div>
                                <h3>{user?.name}</h3>
                                <p className="profile-role">{user?.role}</p>
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {/* Edit Profile */}
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <Card>
                        <h2 className="card-section-title"><FiUser /> Edit Profile</h2>
                        <form onSubmit={handleProfileUpdate}>
                            <Input
                                label="Name"
                                value={profileForm.name}
                                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                icon={<FiUser />}
                            />
                            <Input
                                label="Email"
                                type="email"
                                value={profileForm.email}
                                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                icon={<FiMail />}
                            />
                            <Button type="submit" variant="primary" loading={savingProfile}>Save Changes</Button>
                        </form>
                    </Card>
                </motion.div>

                {/* Change Password */}
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Card>
                        <h2 className="card-section-title"><FiLock /> Change Password</h2>
                        <form onSubmit={handlePasswordUpdate}>
                            <Input
                                label="Current Password"
                                type="password"
                                value={passwordForm.currentPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                icon={<FiLock />}
                            />
                            <Input
                                label="New Password"
                                type="password"
                                value={passwordForm.newPassword}
                                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                icon={<FiLock />}
                            />
                            <Button type="submit" variant="primary" loading={savingPassword}>Update Password</Button>
                        </form>
                    </Card>
                </motion.div>

                {/* Addresses */}
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <Card>
                        <div className="addresses-header">
                            <h2 className="card-section-title"><FiMapPin /> Addresses</h2>
                            <Button variant="ghost" size="sm" icon={<FiPlus />} onClick={() => setShowAddAddress(!showAddAddress)}>
                                Add
                            </Button>
                        </div>

                        {showAddAddress && (
                            <form onSubmit={handleAddAddress} className="address-form">
                                <Input label="Street" value={addressForm.street} onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })} required />
                                <div className="address-row">
                                    <Input label="City" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} required />
                                    <Input label="State" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} required />
                                </div>
                                <div className="address-row">
                                    <Input label="ZIP Code" value={addressForm.zipCode} onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })} required />
                                    <Input label="Country" value={addressForm.country} onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })} required />
                                </div>
                                <Button type="submit" variant="primary" loading={addingAddress}>Add Address</Button>
                            </form>
                        )}

                        <div className="address-list-profile">
                            {(user?.addresses || []).length === 0 ? (
                                <p className="no-items">No addresses yet.</p>
                            ) : (
                                (user?.addresses || []).map((addr) => (
                                    <div key={addr._id} className="address-item">
                                        <div>
                                            <p className="addr-street">{addr.street}</p>
                                            <p className="addr-detail">{addr.city}, {addr.state} {addr.zipCode}, {addr.country}</p>
                                        </div>
                                        <button className="delete-btn" onClick={() => handleDeleteAddress(addr._id)}>
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
