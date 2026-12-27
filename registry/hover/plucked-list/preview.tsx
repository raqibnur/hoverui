import { PluckedList } from "./plucked-list";

/** The questions at the end of a page. Each links to its answer. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[400px] font-sans">
      <PluckedList aria-label="Questions" stringClassName="h-0.5 bg-[#1743c8] dark:bg-[#5c8dff]">
        {["What does it cost?", "How long will it take?", "Can I change my mind?"].map((question) => (
          <a
            key={question}
            href="#plucked-list"
            className="-mx-3 block select-none rounded-lg px-3 py-6 text-[22px] font-medium leading-none tracking-[-0.04em] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current @[340px]:text-[28px]"
          >
            {question}
          </a>
        ))}
      </PluckedList>
    </div>
  );
}
