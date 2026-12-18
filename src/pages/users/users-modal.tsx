import { useState } from "react";
import Modal from "@/components/ui/modal";
import useGlobalProvider from "@/hooks/use-global-provider";
import { User } from "@/api/users/types";
import { EntityType } from "@/types/enum";
import AccountCreated, { NewAccount } from "./account-created";
import UserForm from "./user-form";

const UserModal = () => {
  const { isModalOpen, onModalClose, entity, isEdit, formData } =
    useGlobalProvider();
  // Holds the default password, so it goes as soon as the modal closes.
  const [created, setCreated] = useState<NewAccount>();
  const handleClose = () => {
    setCreated(undefined);
    onModalClose();
  };

  return (
    <Modal
      title={isEdit ? "Edit user" : "Create admin or staff"}
      open={isModalOpen && entity === EntityType.USERS}
      handleClose={handleClose}
      size="2xl"
    >
      {created ? (
        <AccountCreated account={created} onClose={handleClose} />
      ) : (
        <UserForm
          user={isEdit ? (formData as User) : undefined}
          onCreated={setCreated}
          onClose={handleClose}
        />
      )}
    </Modal>
  );
};

export default UserModal;
