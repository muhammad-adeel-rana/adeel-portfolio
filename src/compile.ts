import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import highlight from "rehype-highlight";
import gfm from "remark-gfm";
export async function compileArticle(source: string) {
  const headings: string[] = [];
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [gfm],
    rehypePlugins: [
      highlight,
      () => (tree) => {
        for (const node of tree.children)
          if (node.type === "element" && node.tagName === "h2") {
            node.properties.id = "part-" + headings.length;
            headings.push(
              node.children
                .map((c: { type: string; value?: string }) =>
                  c.type === "text" ? c.value : "",
                )
                .join(""),
            );
          }
      },
    ],
  });
  return { Content, headings };
}
