require 'set'

module Jekyll
  class ArticleRedirects < Generator
    def generate(site)
      articles = site.collections.fetch('articles').docs
      routes = (site.pages + articles).map(&:url).to_set

      articles.each do |article|
        old_path = article.data['redirect_from']
        next unless old_path

        unless old_path.match?(%r{\A/blog/[a-z0-9]+(?:-[a-z0-9]+)*/\z}) && routes.add?(old_path)
          raise Errors::FatalException, "Invalid or duplicate article redirect: #{old_path}"
        end

        redirect = PageWithoutAFile.new(site, site.source, old_path.delete_prefix('/'), 'index.html')
        redirect.data['layout'] = 'redirect'
        redirect.data['redirect_to'] = article.url
        site.pages << redirect
      end
    end
  end
end
