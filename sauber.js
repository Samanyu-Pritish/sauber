/* ======================================================
   Sauber CSS Runtime Engine — v3
   Author: Samanyu + ChatGPT
   ====================================================== */

(function () {

    /* ----------------------------------------------------
       1) Sauber Utility Maps
    ---------------------------------------------------- */

    const colors = {
        red: "#ef4444", blue: "#3b82f6", green: "#22c55e",
        yellow: "#eab308", purple: "#a855f7", pink: "#ec4899",
        orange: "#f97316", teal: "#14b8a6", black: "#000",
        white: "#fff", gray: "#6b7280"
    };

    const utilityMap = {
        /* Spacing */
        m: "margin", mt: "margin-top", mb: "margin-bottom",
        ml: "margin-left", mr: "margin-right",
        p: "padding", pt: "padding-top", pb: "padding-bottom",
        pl: "padding-left", pr: "padding-right",

        /* Sizing */
        w: "width", h: "height", minw: "min-width", minh: "min-height",
        maxw: "max-width", maxh: "max-height",

        /* Flexbox */
        flex: "display:flex",
        "inline-flex": "display:inline-flex",
        "flex-row": "flex-direction:row",
        "flex-col": "flex-direction:column",
        "items-center": "align-items:center",
        "justify-center": "justify-content:center",
        "justify-between": "justify-content:space-between",

        /* Grid */
        grid: "display:grid",
        "grid-cols": "grid-template-columns:repeat",

        /* Text utilities */
        fs: "font-size", fw: "font-weight", ls: "letter-spacing",
        lh: "line-height", ta: "text-align",

        /* Border utilities */
        br: "border-radius",
        bw: "border-width",
        bc: "border-color",

        /* Shadow */
        shadow: "box-shadow:0 2px 8px rgba(0,0,0,0.12)",
        "shadow-lg": "box-shadow:0 4px 16px rgba(0,0,0,0.16)",

        /* Opacity */
        op: "opacity",

        /* Transform */
        scale: "transform:scale",
        rotate: "transform:rotate"
    };


    /* ----------------------------------------------------
       2) Helper: Multi-value spacing
    ---------------------------------------------------- */
    function multi(val) {
        return val.replace(/_/g, " ");
    }

    /* ----------------------------------------------------
       3) Apply Sauber utilities to single element
    ---------------------------------------------------- */
    function applyToElement(el) {
        el.classList.forEach(cls => {

            let original = cls;

            /* -----------------------------------------
               Responsive handling
               sm:bg-red → apply only at sm breakpoint
            ------------------------------------------ */
            const responsivePrefixes = ["sm", "md", "lg", "xl"];
            for (let bp of responsivePrefixes) {
                if (cls.startsWith(bp + ":")) {
                    let core = cls.split(":")[1];

                    let breakpointValue = {
                        sm: 576, md: 768, lg: 992, xl: 1200
                    }[bp];

                    if (window.innerWidth >= breakpointValue) {
                        applyToElement({ classList: new Set([core]), style: el.style });
                    }
                    return;
                }
            }

            /* -----------------------------------------
               Hover / focus handling
            ------------------------------------------ */
            if (cls.startsWith("hover:")) {
                el.addEventListener("mouseenter", () => {
                    el.classList.add(cls.replace("hover:", ""));
                    applyToElement(el);
                });
                el.addEventListener("mouseleave", () => {
                    el.classList.remove(cls.replace("hover:", ""));
                });
                return;
            }

            if (cls.startsWith("focus:")) {
                el.addEventListener("focus", () => {
                    el.classList.add(cls.replace("focus:", ""));
                    applyToElement(el);
                });
                el.addEventListener("blur", () => {
                    el.classList.remove(cls.replace("focus:", ""));
                });
                return;
            }


            /* -----------------------------------------
               Color utilities (bg-red, c-blue)
            ------------------------------------------ */
            if (cls.startsWith("bg-")) {
                let color = cls.replace("bg-", "");
                if (colors[color]) el.style.background = colors[color];
                return;
            }

            if (cls.startsWith("c-")) {
                let color = cls.replace("c-", "");
                if (colors[color]) el.style.color = colors[color];
                return;
            }


            /* -----------------------------------------
               Grid columns (grid-cols-3)
            ------------------------------------------ */
            if (cls.startsWith("grid-cols-")) {
                let n = cls.replace("grid-cols-", "");
                el.style.gridTemplateColumns = `repeat(${n},1fr)`;
                return;
            }


            /* -----------------------------------------
               Scale, rotate
            ------------------------------------------ */
            if (cls.startsWith("scale-")) {
                el.style.transform = `scale(${cls.replace("scale-", "")})`;
                return;
            }

            if (cls.startsWith("rotate-")) {
                el.style.transform = `rotate(${cls.replace("rotate-", "")}deg)`;
                return;
            }


            /* -----------------------------------------
               Utility map (simple)
            ------------------------------------------ */
            if (utilityMap[cls] && utilityMap[cls].includes(":")) {
                let [prop, value] = utilityMap[cls].split(":");
                el.style[prop] = value;
                return;
            }


            /* -----------------------------------------
               Spacing, size, etc (m-1, p-2, w-100px)
            ------------------------------------------ */
            let [key, ...valueParts] = cls.split("-");
            if (!valueParts.length) return;

            let value = multi(valueParts.join("-"));
            let prop = utilityMap[key];

            if (!prop) return;

            /* If property is numeric → convert to rem */
            if (!isNaN(value)) value = value + "rem";

            el.style[prop] = value;
        });
    }


    /* ----------------------------------------------------
       4) Apply to entire DOM
    ---------------------------------------------------- */
    function applySauber() {
        document.querySelectorAll("*").forEach(applyToElement);
    }

    applySauber();

    window.addEventListener("resize", applySauber);


    /* ----------------------------------------------------
       5) Live DOM MutationObserver (auto-apply)
    ---------------------------------------------------- */
    const observer = new MutationObserver(mutations => {
        mutations.forEach(m => {
            if (m.addedNodes.length) {
                m.addedNodes.forEach(node => {
                    if (node.nodeType === 1) applyToElement(node);
                });
            }
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });

})();
