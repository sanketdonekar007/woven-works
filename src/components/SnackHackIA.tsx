import { ArrowDown, Clock, Heart, House, ScanLine, User } from "lucide-react";

type SnackHackIAProps = { accentColor?: string };

const TABS = [
    { label: "Home", icon: House, items: ["Search", "Categories", "Recently scanned"] },
    { label: "History", icon: Clock, items: ["Today", "Earlier this week"] },
    { label: "Scan", icon: ScanLine, items: ["Camera", "Type the barcode"], main: true },
    { label: "Saved", icon: Heart, items: ["Saved snacks"] },
    { label: "Profile", icon: User, items: ["Food preferences", "Notifications", "Security", "Invite friends"] },
];

const PATHS = [
    { title: "When the snack is found", steps: ["Scan", "Verdict and reasons", "Better choice or save"] },
    { title: "When it isn't", steps: ["Scan", "Take three photos", "Check the details", "Verdict and reasons"] },
];

export const SnackHackIA = ({ accentColor = "#FF6B01" }: SnackHackIAProps) => (
    <section className="max-w-6xl mx-auto py-12 md:py-16 px-1" aria-labelledby="snackhack-ia-title">
        <div className="max-w-3xl mb-12 md:mb-16">
            <p className="text-[13px] tracking-[0.2em] uppercase text-white/35 mb-3">Product structure</p>
            <h2 id="snackhack-ia-title" className="text-[26px] md:text-[36px] font-semibold text-white tracking-[-0.03em] mb-4">Information Architecture</h2>
            <p className="text-[15px] md:text-[17px] text-white/50 leading-7">
                Five tabs, with Scan in the middle because it is the reason people open the app. A scan is one step away from a verdict.
            </p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TABS.map(({ label, icon: Icon, items, main }) => (
                <li
                    key={label}
                    className="rounded-2xl border p-5"
                    style={{ borderColor: main ? accentColor : `${accentColor}40`, backgroundColor: main ? `${accentColor}26` : `${accentColor}0d` }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <span
                            className="w-10 h-10 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: main ? accentColor : `${accentColor}26`, color: main ? "#fff" : accentColor }}
                        >
                            <Icon size={20} aria-hidden="true" />
                        </span>
                        <h3 className="text-[17px] font-medium text-white">{label}</h3>
                    </div>
                    <ul className="space-y-2">
                        {items.map((item) => (
                            <li key={item} className="text-[15px] leading-6 text-white/60">{item}</li>
                        ))}
                    </ul>
                </li>
            ))}
        </ul>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
            {PATHS.map(({ title, steps }) => (
                <div key={title} className="rounded-2xl border border-white/10 p-5 md:p-6">
                    <h3 className="text-[15px] font-medium text-white/50 mb-4">{title}</h3>
                    <ol className="flex flex-col items-start gap-2">
                        {steps.map((step, i) => (
                            <li key={step} className="flex flex-col items-start gap-2">
                                {i > 0 && <ArrowDown size={16} aria-hidden="true" className="ml-4" style={{ color: accentColor }} />}
                                <span
                                    className="rounded-full border px-4 py-2 text-[15px] font-medium text-white"
                                    style={{ borderColor: `${accentColor}70`, backgroundColor: `${accentColor}18` }}
                                >
                                    {step}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            ))}
        </div>
    </section>
);
