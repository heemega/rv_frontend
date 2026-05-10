// TypeScript / React

// Full-width divider
export function Divider(props: { className?: string }) {
    return (
        <div
            role="separator"
            aria-orientation="horizontal"
            className={`my-2 h-px bg-gray-200 ${props.className ?? ""}`}
        />
    );
}