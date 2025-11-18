import React, { memo } from "react";
import ReactDOM from "react-dom";
import { useEffect, useRef, useState } from "react";
import "./modal.css";
// import { X } from "react-feather";

const ModalContainer = memo(({ children }) => {
    const domEl = document.getElementById("modal-root");

    if (!domEl) return null;

    // This is where our modal div will be rendered into our 'modal-root' div, no matter where we
    // use this component inside our React tree
    return ReactDOM.createPortal(<div>{children}</div>, domEl);
});

/**
 *
 * Dialog
 *
 */

function useComponentVisible(initialIsVisible, setShowList) {
    const [isComponentVisible, setIsComponentVisible] =
        useState(initialIsVisible);
    const ref = useRef(null);

    const handleClickOutside = (event) => {
        // uses ref to check if outside of Div is clicked
        if (ref.current && !ref.current.contains(event.target)) {
            setIsComponentVisible(false);
            if (setShowList === undefined) {
            } else {
                setShowList(false);
            }
        }
    };

    const handleHideDropdown = (event) => {
        if (event.key === "Escape") {
            setShowList(false);
        }
    };
    useEffect(() => {
        document.addEventListener("keydown", handleHideDropdown, true);
        document.addEventListener("click", handleClickOutside, true);
        return () => {
            document.removeEventListener("keydown", handleHideDropdown, true);
            document.removeEventListener("click", handleClickOutside, true);
        };
    });

    return { ref, isComponentVisible, setIsComponentVisible };
}

const Modal = ({
    open,
    onClose,
    className,
    title,
    body,
    actions,
    fullScreen,
    disableOutside,
    fullBody,
    titleFields,
    overflow,
    ui,
    sticky,
    actionClass,
    bodyClass,
    widthHandle,
    handleOverflow,
    halfScreen,
    titleExtClass,
    titleWrapperClasses,
    custombackgroundIndex,
    dividerStyles,
    customHeaderChildren,
    customHeader,
}) => {
    useComponentVisible(open, onClose);

    /**
     *
     * @param  {boolean} open // pass true to show modal
     * @param  {Function} onClose // handle closing of modal
     * @param  {String} title // shows title of modal
     * @param  {ReactDOM} body // render main content of modal here
     * @param  {ReactDOM} actions // renders at bottom of modal
     * @param  {boolean} fullScreen // make modal cover whole screen
     * @param  {boolean} halfScreen // make modal cover whole screen
     */

    // const dialogHeight = halfScreen? { minHeight: "200px", overflowY: "auto"}:{ maxHeight: "calc(87vh)" };
    const dialogHeight = { maxHeight: "calc(87vh) z-[1001]" };

    const children = (
        <>
            <div
                className={`w-screen ${custombackgroundIndex ? custombackgroundIndex : "z-[10000]"} fixed top-0 left-0 bg-black bg-opacity-50 h-screen ${fullBody ? "!h-[100vh-24px]" : ""
                    } `}
                onClick={disableOutside === true ? "" : onClose}
            />
            <div
                style={{
                    overflow: handleOverflow ? "visible" : "",
                }}
                className={`fixed z-[10000] shadow-2xl bg-white ${!overflow ? "overflow-y-auto" : ""
                    }
        ${fullScreen === true
                        ? "left-0 top-0 w-full !h-[100vh-26rem] overflow-auto"
                        : // halfScreen === true? " left-1/2 top-1/4 transform -translate-x-1/2 -translate-y-1/4 rounded-lg min-w-2xl w-1/2 "
                        halfScreen
                            ? "left-1/2 top-1/4 transform -translate-x-1/2 -translate-y-1/4 rounded-lg min-w-2xl w-3/4"
                            : "left-1/2 top-1/4 transform -translate-x-1/2 -translate-y-1/4 rounded-lg min-w-2xl  slide-dialog"
                    }
        ${className && className !== "" ? className : ""} ${widthHandle && `w-[${widthHandle}]`}`}
            >
                {title !== undefined && (
                    <div className={`min-[770px]:mt-0 max-[770px]:mt-0  md:mt-0 lg:mt-0 flex flex-wrap items-center justify-between px-4 py-3 rounded-tl-lg rounded-tr-lg ${titleWrapperClasses && titleWrapperClasses}`}>
                        <h3
                            className={`m-0 ext-lg ${titleExtClass ? titleExtClass : "text-black"
                                }  md:pr-20  capitalize`}
                        >
                            {title}
                        </h3>
                        <div className="flex gap-4">
                            {titleFields}
                            <button
                                type="button"
                                className="text-gray-700 hover:text-gray-500 text-xl font-semibold"
                                data-testid="close-modal"
                                onClick={onClose}
                            >
                                <i className="ri-close-circle-line"></i>
                                X
                                {/* <X /> */}

                            </button>
                        </div>
                    </div>
                )}
                {customHeader !== undefined && (
                    <div className={`min-[770px]:mt-0 max-[770px]:mt-0  md:mt-0 lg:mt-0 flex flex-wrap items-center justify-between px-4 py-3 rounded-tl-lg rounded-tr-lg ${titleWrapperClasses && titleWrapperClasses}`}>
                        {customHeaderChildren}
                    </div>
                )}
                <hr />
                {body !== undefined && (
                    <div
                        style={fullBody === true ? {} : dialogHeight}
                        className={` ${ui ? "" : handleOverflow ? "overflow-visible p-4 max-h-[80vh]" : "overflow-auto p-4 max-h-[80vh]"} ${bodyClass ? bodyClass : ""
                            } break-words`}
                    >
                        {body}
                    </div>
                    //   <div
                    //   style={{ maxHeight: "80vh", overflowY: "auto" }} // Ensures scrolling
                    //   className={`p-4 ${bodyClass ? bodyClass : ""} break-words`}
                    // >
                    //   {body}
                    // </div>
                )}
                {actions !== undefined && (
                    <div
                        className={`w-full flex justify-end px-4 pb-4 bg-white  ${sticky ? "sticky" : ""
                            } ${actionClass ? actionClass : ""}`}
                    >
                        {actions}
                    </div>
                )}
            </div>
        </>
    );

    return open ? <ModalContainer>{children}</ModalContainer> : null;
};

export default Modal;
