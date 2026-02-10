import { Modal } from "antd";
import { FC, PropsWithChildren } from "react";
import { DefaultModalFooter } from "shared/components";

type Props = {
    isOpen: boolean;
    closeOpen: () => void;
    onAcceptModal: () => void;
    title: string;
};

const ExcelTablePanelModal: FC<PropsWithChildren<Props>> = (props) => {
    const { isOpen, closeOpen, onAcceptModal, children, title } = props;

    return (
        <Modal
            open={isOpen}
            centered
            title={title}
            onClose={closeOpen}
            width={1100}
            onCancel={closeOpen}
            footer={() => (
                <DefaultModalFooter
                    onAccept={() => {
                        onAcceptModal();
                        closeOpen();
                    }}
                    onReject={closeOpen}
                />
            )}
        >
            {children}
        </Modal>
    );
};

export default ExcelTablePanelModal;
