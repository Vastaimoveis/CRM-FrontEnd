interface Props {
    onClose: () => void;
}

export default function DocumentFolderFooter({ onClose }: Props) {


    return (
        <footer className="
                                flex shrink-0 justify-end
                                border-t border-slate-200
                                bg-white px-6 py-4
                            ">
            <button
                type="button"
                onClick={onClose}
                className="
                                        rounded-xl border border-slate-200
                                        bg-white px-5 py-2.5
                                        text-sm font-medium text-slate-600
                                        transition hover:bg-slate-50
                                    "
            >
                Fechar
            </button>
        </footer>
    )
}