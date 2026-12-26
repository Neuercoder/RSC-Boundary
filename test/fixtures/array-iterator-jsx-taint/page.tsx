import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  let boundedValue = value;
  boundedValue = process.env.PRIVATE_VALUE;
  boundedValue = process.env.PRIVATE_TWO;
  boundedValue = process.env.PRIVATE_THREE;
  boundedValue = process.env.PRIVATE_FOUR;
  const stored = [<span>{value}</span>];
  const method = "values";
  const custom = { values: () => "public", entries: () => "public" };
  return <>
    <Client
      values_receiver={[<span>{value}</span>].values()}
      values_bracket={[<span>{value}</span>]["values"]()}
      values_parenthesized={(([<span>{value}</span>])["values"])()}
      values_nested={[[{ content: <span>{value}</span> }]].values()}
      values_spread={[...[<span>{value}</span>]].values()}
      values_nestedCall={[[1].map(() => <span>{value}</span>)].values()}
      values_attribute={[<div data-value={value} />].values()}
      values_holes={[, <span>{value}</span>].values()}
      values_multiple={[<span>{value}</span>, <b>{value}</b>].values()}
      values_bounded={[<span>{boundedValue}</span>].values()}
      values_ignoredArgument={[<span>{value}</span>].values("ignored")}
    />
    <Client {...{ content: [<span>{value}</span>].values() }} />
    <Client>{[<span>{value}</span>].values()}</Client>
    <Client
      values_clean={["public", <span>safe</span>].values()}
      values_empty={[].values()}
      values_sparse={[, ,].values()}
      values_argumentOnly={["public"].values(<span>{value}</span>)}
      values_spreadArgumentOnly={["public"].values(...[<span>{value}</span>])}
      values_storedFunction={[() => <span>{value}</span>].values()}
      values_discarded={[(<span>{value}</span>, "public")].values()}
      values_identifier={stored.values()}
      values_custom={custom.values(<span>{value}</span>)}
      values_dynamic={[<span>{value}</span>][method]()}
      values_template={[<span>{value}</span>][`values`]()}
      values_chained={[<span>{value}</span>].values().values()}
    />
    <Client
      entries_receiver={[<span>{value}</span>].entries()}
      entries_bracket={[<span>{value}</span>]["entries"]()}
      entries_parenthesized={(([<span>{value}</span>])["entries"])()}
      entries_nested={[[{ content: <span>{value}</span> }]].entries()}
      entries_spread={[...[<span>{value}</span>]].entries()}
      entries_nestedCall={[[1].map(() => <span>{value}</span>)].entries()}
      entries_attribute={[<div data-value={value} />].entries()}
      entries_holes={[, <span>{value}</span>].entries()}
      entries_multiple={[<span>{value}</span>, <b>{value}</b>].entries()}
      entries_bounded={[<span>{boundedValue}</span>].entries()}
      entries_ignoredArgument={[<span>{value}</span>].entries("ignored")}
    />
    <Client {...{ content: [<span>{value}</span>].entries() }} />
    <Client>{[<span>{value}</span>].entries()}</Client>
    <Client
      entries_clean={["public", <span>safe</span>].entries()}
      entries_empty={[].entries()}
      entries_sparse={[, ,].entries()}
      entries_argumentOnly={["public"].entries(<span>{value}</span>)}
      entries_spreadArgumentOnly={["public"].entries(...[<span>{value}</span>])}
      entries_storedFunction={[() => <span>{value}</span>].entries()}
      entries_discarded={[(<span>{value}</span>, "public")].entries()}
      entries_identifier={stored.entries()}
      entries_custom={custom.entries(<span>{value}</span>)}
      entries_dynamic={[<span>{value}</span>][method]()}
      entries_template={[<span>{value}</span>][`entries`]()}
      entries_chained={[<span>{value}</span>].entries().entries()}
    />
    <Client keysOnly={[<span>{value}</span>].keys()} />
  </>;
}
